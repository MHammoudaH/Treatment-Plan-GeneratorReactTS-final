import { useId } from 'react';
import {
  MAX_DISCOUNT_PERCENT,
  PACKAGE_DISCOUNT_PRESETS,
  PACKAGE_DISCOUNT_ROUNDING,
  applyPackageDiscount,
  type PackageDiscountInput,
  type PackageDiscountMode,
  type PackageDiscountRounding,
} from '../lib/pricing/packageDiscount';

interface Props {
  value: PackageDiscountInput;
  onChange: (next: PackageDiscountInput) => void;
  /** The package before the discount (after any per-visit / manual price override). */
  base: number;
  /** The calculated package before any override (equal to `base` when there is none). */
  calculated: number;
  /** Added after the discount and never discounted (the flight ticket); 0 when none. */
  extra?: number;
  currency: string;
  money: (amount: number) => string;
  /** Short heading, e.g. the option's name. */
  title?: string;
}

const MODES: Array<[PackageDiscountMode, string]> = [
  ['none', 'No discount'],
  ['percent', '% off the package'],
  ['amount', 'Fixed amount off'],
];

const ROUNDING_LABEL: Record<PackageDiscountRounding, string> = {
  1: 'whole amount',
  10: 'nearest 10',
  50: 'nearest 50',
  100: 'nearest 100',
};

function numberOrNull(raw: string): number | null {
  if (raw.trim() === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** The coordinator's package discount: none, a percentage or a fixed amount, rounded down to a
 *  clean price — with a live preview of what the patient pays and saves. The same
 *  `applyPackageDiscount` the pricing engine uses computes the preview. */
export function PackageDiscountFields({ value, onChange, base, calculated, extra = 0, currency, money, title }: Props) {
  const id = useId();
  const result = applyPackageDiscount(base, value);
  const set = (patch: Partial<PackageDiscountInput>) => onChange({ ...value, ...patch });
  const overrideSaving = Math.max(0, Math.round((calculated - base) * 100) / 100);
  const totalSaving = overrideSaving + result.discount;

  return (
    <div className="discount-box">
      <div className="discount-head">
        <strong>Package discount{title ? ` — ${title}` : ''}</strong>
        <div className="segmented" role="group" aria-label="Discount type">
          {MODES.map(([mode, label]) => (
            <button
              type="button"
              key={mode}
              className={value.mode === mode ? 'active' : ''}
              aria-pressed={value.mode === mode}
              onClick={() => set({ mode, percent: mode === 'percent' && value.percent === null ? 10 : value.percent })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {value.mode === 'percent' && (
        <div className="discount-row">
          <div className="chips">
            {PACKAGE_DISCOUNT_PRESETS.map((preset) => (
              <button type="button" key={preset} className={`chip${value.percent === preset ? ' active' : ''}`} onClick={() => set({ percent: preset })}>
                {preset}%
              </button>
            ))}
          </div>
          <label htmlFor={`${id}-pct`} className="sr-only">
            Custom percentage
          </label>
          <input
            id={`${id}-pct`}
            className="discount-input"
            type="number"
            min={0}
            max={MAX_DISCOUNT_PERCENT}
            step={0.5}
            value={value.percent ?? ''}
            onChange={(e) => set({ percent: numberOrNull(e.target.value) })}
            placeholder="Custom %"
          />
        </div>
      )}

      {value.mode === 'amount' && (
        <div className="discount-row">
          <label htmlFor={`${id}-amount`}>Amount off ({currency})</label>
          <input
            id={`${id}-amount`}
            className="discount-input"
            type="number"
            min={0}
            step={1}
            value={value.amount ?? ''}
            onChange={(e) => set({ amount: numberOrNull(e.target.value) })}
            placeholder="e.g. 300"
          />
        </div>
      )}

      {value.mode !== 'none' && (
        <div className="discount-row">
          <label htmlFor={`${id}-round`}>Round the final price down to the</label>
          <select id={`${id}-round`} value={value.roundTo} onChange={(e) => set({ roundTo: Number(e.target.value) as PackageDiscountRounding })}>
            {PACKAGE_DISCOUNT_ROUNDING.map((step) => (
              <option key={step} value={step}>
                {ROUNDING_LABEL[step]}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="discount-preview">
        <div className="summary-row">
          <span>Package {overrideSaving > 0 ? '(after your price override)' : 'before discount'}</span>
          <strong>{money(base)}</strong>
        </div>
        {result.discount > 0 && (
          <div className="summary-row discount-line">
            <span>Discount{result.percent !== null ? ` ${result.percent}%` : ''}{value.roundTo > 1 ? `, rounded down to the ${ROUNDING_LABEL[value.roundTo]}` : ''}</span>
            <strong>− {money(result.discount)}</strong>
          </div>
        )}
        <div className="summary-row summary-total">
          <span>Patient pays{extra > 0 ? ' (+ flight ticket, not discounted)' : ''}</span>
          <strong>{money(result.final + extra)}</strong>
        </div>
        {totalSaving > 0 ? (
          <p className="hint">
            The proposal shows the original price {money(calculated + extra)} crossed out and “saves {money(totalSaving)}
            {result.percent !== null && overrideSaving === 0 ? ` (${result.percent}%)` : ''}”.
            {overrideSaving > 0 && result.discount > 0 ? ' The saving includes your per-visit / manual price override, so no percentage is printed.' : ''}
          </p>
        ) : (
          <p className="hint">No discount: the proposal shows the package price only.</p>
        )}
      </div>
    </div>
  );
}
