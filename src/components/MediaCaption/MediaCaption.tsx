import s from "./MediaCaption.module.scss";

export function MediaCaption({ number, label, detail, className }: {
  number: number;
  label: string;
  detail?: string;
  className?: string;
}) {
  return (
    <div className={className ? `${s.caption} ${className}` : s.caption}>
      <span aria-hidden="true">{String(number).padStart(2, "0")}</span>
      <span>
        {label}
        {detail && <span className={s.detail}><span aria-hidden="true"> // </span>{detail}</span>}
      </span>
    </div>
  );
}
