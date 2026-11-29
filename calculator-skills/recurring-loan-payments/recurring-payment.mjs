// Original Calculator Skills companion model. The live CT05 model remains untouched.
function finite(name, v) {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new RangeError(name + " must be a number.");
  return v;
}
function frequency(name, v) {
  if (!Number.isSafeInteger(v) || v < 1) throw new RangeError(name + " must be a positive whole number.");
  return v;
}
function factors({N, I, PpY, CpY, PmtAt}) {
  frequency("N", N);
  if (finite("I(%)", I) < 0) throw new RangeError("This lesson uses a non-negative nominal annual rate.");
  frequency("PpY", PpY);
  frequency("CpY", CpY);
  if (PmtAt !== "BEGIN" && PmtAt !== "END") throw new RangeError("Select END or BEGIN.");
  const perPaymentLog = (CpY / PpY) * Math.log1p(I / 100 / CpY);
  const i = Math.expm1(perPaymentLog);
  const growth = Math.exp(N * perPaymentLog);
  const series = (i === 0 ? N : Math.expm1(N * perPaymentLog) / i) * (PmtAt === "BEGIN" ? 1 + i : 1);
  if (!Number.isFinite(growth) || !Number.isFinite(series) || series <= 0)
    throw new RangeError("The rate and term are too large to display.");
  return { growth, series };
}
export function solvePayment(inputs) {
  const {growth, series} = factors(inputs);
  const pmt = -(finite("PV", inputs.PV) * growth + finite("FV", inputs.FV)) / series;
  if (!Number.isFinite(pmt)) throw new RangeError("The payment is too large to display.");
  return pmt === 0 ? 0 : pmt;
}
export function solveFutureValue(inputs) {
  const {growth, series} = factors(inputs);
  const fv = -(finite("PV", inputs.PV) * growth + finite("Pmt", inputs.Pmt) * series);
  if (!Number.isFinite(fv)) throw new RangeError("The future value is too large to display.");
  return fv === 0 ? 0 : fv;
}
