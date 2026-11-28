export function PlainText({ text }: { text: string }) {
  const paragraphs = text.replace(/\r\n/g, "\n").split(/\n{2,}/)
  return (
    <div data-about-copy>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="mb-4 max-w-full break-words leading-relaxed last:mb-0">
          {paragraph.split("\n").map((line, lineIndex) => (
            <span key={lineIndex}>
              {lineIndex > 0 ? <br /> : null}
              {line}
            </span>
          ))}
        </p>
      ))}
    </div>
  )
}
