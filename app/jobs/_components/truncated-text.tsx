type TruncatedTextProps = {
  text: string | null;
  className: string;
};

export function TruncatedText({ text, className }: TruncatedTextProps) {
  if (!text) return "—";
  return (
    <div className={`${className} truncate`} title={text}>
      {text}
    </div>
  );
}
