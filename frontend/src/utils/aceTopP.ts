// ACE-Step's top-p, as the backend fills it in (backend/app/ace_step_plan.py): with "thinking" on a cut at 0.9 makes songs
// get stuck on one passage, so a job that names none gets the highest value the API takes. 1.0 itself is read as "not
// set" and becomes 0.9 again.
export const ACE_TOP_P_MAX = 0.9999
export const ACE_TOP_P_DEFAULT = 0.9

/** What a take gets when top-p is left alone. A song from a description keeps 0.9: the same value draws its words. */
export const aceTopPDefault = (thinking: boolean, fromDescription: boolean): number => (thinking && !fromDescription ? ACE_TOP_P_MAX : ACE_TOP_P_DEFAULT)
export const clampAceTopP = (v: number): number => Math.min(ACE_TOP_P_MAX, Math.max(0.01, v))
