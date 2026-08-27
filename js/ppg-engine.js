/*
 * PPG signal engine.
 *
 * generateSignal() produces a synthetic PPG waveform (mock data, standing in
 * for a real camera/sensor capture for this version of the app).
 *
 * analyze() is a genuine, self-contained signal-processing pipeline: it does
 * NOT read the generator's hidden parameters. It re-derives heart rate, HRV,
 * a stiffness-index PWV proxy and a pulse-contour-based vascular-aging score
 * purely from the waveform samples, the same way it would for a real
 * captured signal later on. All of these are simplified, illustrative
 * estimates - not a calibrated medical device - and are always shown to the
 * user with that disclaimer.
 *
 * References used for the approximation methods:
 *  - Millasseau S.C. et al., "Determination of Age-Related Increases in
 *    Large Artery Stiffness by Digital Volume Pulse Contour Analysis"
 *    (Stiffness Index = subject height / time-delay between the systolic
 *    and diastolic peaks).
 *  - Reflection Index (diastolic/systolic amplitude ratio): a lower ratio
 *    indicates an earlier, stronger wave reflection typical of stiffer
 *    arteries - used here as a second, independent stiffness cue alongside
 *    the Stiffness Index above.
 */
const PPGEngine = (function () {
  function gauss(t, mu, sigma, amp) {
    const z = (t - mu) / sigma;
    return amp * Math.exp(-0.5 * z * z);
  }

  function randn() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  /**
   * stiffness: 0 (very elastic / young vessels) .. 1 (very stiff / aged vessels)
   */
  function generateSignal(opts) {
    const durationSec = (opts && opts.durationSec) || 18;
    const fs = (opts && opts.fs) || 100;
    const targetHR = (opts && opts.targetHR) || 70;
    const stiffness = clamp((opts && opts.stiffness != null) ? opts.stiffness : 0.5, 0, 1);
    const noise = (opts && opts.noise != null) ? opts.noise : 0.015;

    const totalSamples = Math.round(durationSec * fs);
    const signal = new Array(totalSamples).fill(0);

    // Stiffer vessels -> reflected (diastolic) wave returns earlier and is
    // relatively smaller, mirroring real pulse-wave physiology. riBase is
    // capped below ~0.68 so the diastolic bump never gets close enough to
    // the systolic peak's amplitude to be mistaken for a second heartbeat
    // by the peak detector below.
    const riBase = 0.68 - 0.38 * stiffness;
    const dtFracBase = 0.38 - 0.20 * stiffness;

    let tCursor = 0;
    while (tCursor < durationSec) {
      const rr = (60 / targetHR) * (1 + (Math.random() - 0.5) * 0.08);
      const ri = clamp(riBase + (Math.random() - 0.5) * 0.06, 0.15, 0.9);
      const dtFrac = clamp(dtFracBase + (Math.random() - 0.5) * 0.03, 0.12, 0.5);

      const sysPeakT = 0.16 * rr;
      const sysWidth = 0.075 * rr;
      const diaPeakT = sysPeakT + dtFrac * rr;
      const diaWidth = 0.10 * rr;

      const beatSamples = Math.round(rr * fs);
      const baseIdx = Math.round(tCursor * fs);
      for (let i = 0; i < beatSamples; i++) {
        const idx = baseIdx + i;
        if (idx >= totalSamples) break;
        const tLocal = i / fs;
        signal[idx] += gauss(tLocal, sysPeakT, sysWidth, 1.0) + gauss(tLocal, diaPeakT, diaWidth, ri);
      }
      tCursor += rr;
    }

    for (let i = 0; i < totalSamples; i++) {
      const t = i / fs;
      signal[i] += 0.04 * Math.sin(2 * Math.PI * 0.22 * t); // breathing baseline wander
      signal[i] += noise * randn();                         // measurement noise
    }

    return { signal, fs, durationSec };
  }

  function movingAverage(arr, windowSize) {
    const out = new Array(arr.length).fill(0);
    let sum = 0;
    for (let i = 0; i < arr.length; i++) {
      sum += arr[i];
      if (i >= windowSize) sum -= arr[i - windowSize];
      out[i] = sum / Math.min(i + 1, windowSize);
    }
    return out;
  }

  function detrendAndSmooth(signal, fs) {
    const baseline = movingAverage(signal, Math.round(fs * 1.5));
    const detrended = signal.map((v, i) => v - baseline[i]);
    return movingAverage(detrended, 3);
  }

  function findPeaks(signal, fs, maxBpm) {
    const n = signal.length;
    const mean = signal.reduce((a, b) => a + b, 0) / n;
    const variance = signal.reduce((a, b) => a + (b - mean) * (b - mean), 0) / n;
    const std = Math.sqrt(variance);
    const threshold = mean + 0.4 * std;
    // maxBpm doubles as a minimum-spacing guard against mistaking a
    // prominent diastolic bump for a second systolic beat.
    const minDistance = Math.round(fs * 60 / (maxBpm || 150));

    const peaks = [];
    for (let i = 1; i < n - 1; i++) {
      if (signal[i] > threshold && signal[i] >= signal[i - 1] && signal[i] >= signal[i + 1]) {
        if (peaks.length === 0 || i - peaks[peaks.length - 1] >= minDistance) {
          peaks.push(i);
        } else if (signal[i] > signal[peaks[peaks.length - 1]]) {
          peaks[peaks.length - 1] = i;
        }
      }
    }
    return peaks;
  }

  function analyze(signal, fs, heightCm) {
    const height = heightCm || 165;
    const smoothed = detrendAndSmooth(signal, fs);
    const peaks = findPeaks(smoothed, fs, 150);

    if (peaks.length < 3) {
      return { ok: false, reason: 'สัญญาณไม่ชัดเจนพอ กรุณาลองวัดใหม่อีกครั้ง' };
    }

    // --- heart rate & HRV from RR intervals ---
    const rrList = [];
    for (let i = 1; i < peaks.length; i++) {
      const rr = (peaks[i] - peaks[i - 1]) / fs;
      if (rr >= 60 / 180 && rr <= 60 / 40) rrList.push(rr);
    }
    const meanRR = rrList.reduce((a, b) => a + b, 0) / rrList.length;
    const hr = Math.round(60 / meanRR);
    const rrMs = rrList.map(v => v * 1000);
    const rrMean = rrMs.reduce((a, b) => a + b, 0) / rrMs.length;
    const sdnn = Math.sqrt(rrMs.reduce((a, b) => a + (b - rrMean) * (b - rrMean), 0) / rrMs.length);
    let rmssdSum = 0;
    for (let i = 1; i < rrMs.length; i++) rmssdSum += (rrMs[i] - rrMs[i - 1]) * (rrMs[i] - rrMs[i - 1]);
    const rmssd = Math.sqrt(rmssdSum / Math.max(1, rrMs.length - 1));

    // --- diastolic (late-systole/early-diastole) amplitude & delay per beat ---
    // Rather than requiring a clearly-separated dicrotic notch (which
    // physiologically washes out on stiff, low-reflection vessels - exactly
    // the cases we most want to detect), take the highest point within the
    // plausible diastolic window after each systolic peak. On an elastic
    // vessel that lands on the true diastolic peak; on a stiff one it lands
    // on the decaying shoulder, giving a smaller ratio and shorter delay
    // either way - so the estimate degrades gracefully instead of failing.
    const riValues = [];
    const dtValues = [];
    for (let i = 0; i < peaks.length - 1; i++) {
      const sysIdx = peaks[i];
      const localRR = (peaks[i + 1] - sysIdx) / fs;
      const searchStart = sysIdx + Math.round(fs * 0.10);
      const searchEnd = Math.min(peaks[i + 1] - Math.round(fs * 0.05), sysIdx + Math.round(fs * Math.min(localRR * 0.6, 0.6)));
      if (searchEnd <= searchStart) continue;

      let bestIdx = searchStart, bestVal = smoothed[searchStart];
      for (let j = searchStart + 1; j < searchEnd; j++) {
        if (smoothed[j] > bestVal) {
          bestVal = smoothed[j];
          bestIdx = j;
        }
      }
      const sysAmp = smoothed[sysIdx];
      if (sysAmp <= 0) continue;

      riValues.push(clamp(bestVal / sysAmp, 0, 1));
      dtValues.push((bestIdx - sysIdx) / fs);
    }

    const haveEnoughBeats = riValues.length >= Math.max(2, Math.floor((peaks.length - 1) * 0.25));
    const ri = haveEnoughBeats ? riValues.reduce((a, b) => a + b, 0) / riValues.length : 0.4;
    const dt = haveEnoughBeats ? dtValues.reduce((a, b) => a + b, 0) / dtValues.length : 0.24;

    // Stiffness Index (PWV proxy): height / transit-time delay
    const heightM = height / 100;
    const pwv = clamp(heightM / dt, 4, 16);

    // --- arterial-stiffness score -> vascular age, from the two pulse-contour
    // features above (Stiffness Index / PWV proxy and Reflection Index).
    // Both rise or fall consistently with true vessel stiffness in this model,
    // which is more numerically robust on a single short recording than
    // hunting for second-derivative (SDPTG) inflection points sample-by-sample.
    const pwvNorm = clamp((pwv - 5) / (11 - 5), 0, 1);      // ~5-11 m/s covers this model's range
    const riNorm = clamp((0.7 - ri) / (0.7 - 0.15), 0, 1);  // lower reflection index -> stiffer
    const stiffnessScore = clamp(0.6 * pwvNorm + 0.4 * riNorm, 0, 1);
    const vascularAge = Math.round(clamp(20 + stiffnessScore * 60, 20, 80));

    // Heuristic pulse-wave-derived blood pressure estimate - NOT a validated
    // clinical model. Always shown with an explicit disclaimer to the user.
    const sbp = Math.round(clamp(106 + (pwv - 7) * 3.2 + (hr - 70) * 0.15 + (1 - ri) * 14, 90, 160));
    const dbp = Math.round(clamp(68 + (pwv - 7) * 1.6 + (hr - 70) * 0.08 + (1 - ri) * 7, 55, Math.min(100, sbp - 20)));

    return {
      ok: true,
      hr,
      sdnn: Math.round(sdnn),
      rmssd: Math.round(rmssd),
      ri: Number(ri.toFixed(2)),
      dt: Number(dt.toFixed(3)),
      pwv: Number(pwv.toFixed(1)),
      stiffnessScore: Number(stiffnessScore.toFixed(2)),
      vascularAge,
      sbp,
      dbp,
      smoothed,
      peaks
    };
  }

  return { generateSignal, analyze };
})();
