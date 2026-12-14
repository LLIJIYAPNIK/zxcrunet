type SectionHeadProps = {
  id: string;
  label: string;
  title: string;
  titleMuted?: string;
};

export function SectionHead({ id, label, title, titleMuted }: SectionHeadProps) {
  return (
    <div className="mb-10 flex flex-col gap-3 lg:mb-14">
      <span className="zxc-blood-text font-display text-[clamp(0.95rem,1.2vw,1.25rem)] tracking-[0.11em] uppercase">
        {label}
      </span>
      <h2
        id={id}
        className="zxc-blood-display max-w-[18ch] font-display text-[clamp(2.8rem,6.4vw,5.6rem)] leading-[0.88] font-light tracking-[-0.03em]"
      >
        {title}
        {titleMuted && <span className="opacity-70"> {titleMuted}</span>}
      </h2>
    </div>
  );
}
