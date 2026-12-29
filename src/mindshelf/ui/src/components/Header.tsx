import { BrandMark, PlusIcon } from "./Icons";

export function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="#top" aria-label="MindShelf، بازگشت به بالای صفحه">
        <BrandMark className="brand__mark" />
        <span className="brand__text">
          <span className="brand__name" lang="en" dir="ltr">
            MindShelf
          </span>
          <span className="brand__tagline">قفسه‌ی ایده‌های تو</span>
        </span>
      </a>

      <a className="header-link" href="#composer">
        <PlusIcon />
        <span>ایده‌ی تازه</span>
      </a>
    </header>
  );
}
