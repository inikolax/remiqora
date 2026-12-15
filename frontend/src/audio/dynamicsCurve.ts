/**
 * The static curve of a Web Audio DynamicsCompressorNode, as the browsers compute it (Chromium, WebKit and Firefox
 * all run WebKit's DynamicsCompressorKernel): the gain a steady signal gets, including the automatic "makeup gain"
 * every such node applies even when it never compresses. Pure, so the mixer's settings can be checked under Node.
 *
 * Why it matters: the node multiplies everything by (1 / curve(0 dBFS)) ^ 0.6. A strip compressor left at ratio 1
 * with the default 30 dB knee still bends its knee (k ≈ 0.1) and adds up to +0.23 dB; the master limiter
 * (-2 dB, ratio 20, hard knee) adds +1.14 dB to everything below its threshold. The mixer therefore
 *  - gives a neutral strip compressor (ratio <= 1) a hard knee: its curve is then the identity and its makeup 1,
 *    so it passes the signal unchanged while keeping its look-ahead delay (every lane delays the same);
 *  - follows the limiter with a gain of 1 / its makeup, so below its threshold the master is unity gain.
 */

/** The knee a strip compressor gets: none when it is neutral (ratio <= 1), the node's default 30 dB otherwise. */
export function stripKnee(ratio: number): number {
  return ratio <= 1 ? 0 : 30
}

const dbToLin = (db: number): number => Math.pow(10, db / 20)
const linToDb = (x: number): number => 20 * Math.log10(x)

/** The kernel's static curve for one setting: the output level of a steady input level (linear), and its makeup. */
export function compressorCurve(thresholdDb: number, kneeDb: number, ratio: number): { saturate: (x: number) => number; makeup: number } {
  const lt = dbToLin(thresholdDb)
  const slope = 1 / ratio
  const kneeCurve = (x: number, k: number): number => (x < lt ? x : lt + (1 - Math.exp(-k * (x - lt))) / k)
  const slopeAt = (x: number, k: number): number => {
    if (x < lt) return 1
    const x2 = x * 1.001
    const xDb = linToDb(x)
    const x2Db = linToDb(x2)
    return (linToDb(kneeCurve(x2, k)) - linToDb(kneeCurve(x, k))) / (x2Db - xDb)
  }
  // the kernel's search for the knee's k (15 steps between 0.1 and 10000)
  const kneeX = dbToLin(thresholdDb + kneeDb)
  let minK = 0.1
  let maxK = 10000
  let k = 5
  for (let i = 0; i < 15; i++) {
    if (slopeAt(kneeX, k) < slope) maxK = k
    else minK = k
    k = Math.sqrt(minK * maxK)
  }
  const kneeThreshDb = thresholdDb + kneeDb
  const kneeThresh = dbToLin(kneeThreshDb)
  const yKneeDb = linToDb(kneeCurve(kneeThresh, k))
  const saturate = (x: number): number => (x < kneeThresh ? kneeCurve(x, k) : dbToLin(yKneeDb + slope * (linToDb(x) - kneeThreshDb)))
  const makeup = Math.pow(1 / saturate(1), 0.6)
  return { saturate, makeup }
}

/** The gain a steady signal at `levelDb` gets through the node (its compression times its makeup). */
export function compressorGain(thresholdDb: number, kneeDb: number, ratio: number, levelDb: number): number {
  const c = compressorCurve(thresholdDb, kneeDb, ratio)
  const x = dbToLin(levelDb)
  return (c.saturate(x) / x) * c.makeup
}

/**
 * The makeup gain of a hard-knee compressor (knee 0): (1 / (threshold x (1 - 1/ratio)) in dB) ^ 0.6, exactly, for
 * any k (with no knee the curve has no bend for k to shape). The master limiter's trim is its inverse.
 */
export function hardKneeMakeup(thresholdDb: number, ratio: number): number {
  if (thresholdDb >= 0 || ratio <= 1) return 1
  return dbToLin(-0.6 * thresholdDb * (1 - 1 / ratio))
}
