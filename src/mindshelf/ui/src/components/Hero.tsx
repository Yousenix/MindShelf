import { SparkleIcon } from "./Icons";
import { formatNumber } from "../utils";

interface HeroProps {
  /** null while the shelf is still loading or unavailable. */
  noteCount: number | null;
}

function countMessage(noteCount: number | null) {
  if (noteCount === null) return "قفسه‌ی شخصی‌ات، آماده‌ی ایده‌های تازه‌ست.";
  if (noteCount === 0) return "قفسه‌ات هنوز خالیه؛ اولین ایده رو بنویس.";

  return (
    <>
      الان <strong>{formatNumber(noteCount)}</strong> ایده روی قفسه‌ات داری.
    </>
  );
}

export function Hero({ noteCount }: HeroProps) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__copy">
        <p className="eyebrow">
          <span className="eyebrow__dot" aria-hidden="true" />
          یک جای ساده برای ایده‌های پراکنده
        </p>

        <h1 id="hero-title">
          ایده‌هات رو جمع کن،
          <br />
          <span className="hero__highlight">بعد راحت پیداشون کن.</span>
        </h1>

        <p className="hero__lead">
          هر فکر تازه‌ای ارزش یک جای مشخص رو داره. بنویسش، روی قفسه‌ات نگهش
          دار و هر وقت خواستی بین یادداشت‌هات بگرد.
        </p>

        <p className="hero__meta">
          <span className="hero__meta-icon" aria-hidden="true">
            <SparkleIcon />
          </span>
          <span>{countMessage(noteCount)}</span>
        </p>
      </div>

      <div className="hero-art" aria-hidden="true">
        <span className="hero-art__halo" />
        <div className="hero-art__sheet" />
        <div className="hero-art__note">
          <span className="hero-art__tape" />
          <div className="hero-art__label">
            <span>یادداشت تازه</span>
            <SparkleIcon />
          </div>
          <p>
            هر ایده‌ی خوب،
            <br />
            از یک جمله‌ی ساده شروع می‌شه.
          </p>
          <div className="hero-art__signature">
            <span />
            یک جای مشخص روی قفسه
          </div>
        </div>
        <SparkleIcon className="hero-art__spark hero-art__spark--one" />
        <SparkleIcon className="hero-art__spark hero-art__spark--two" />
      </div>
    </section>
  );
}
