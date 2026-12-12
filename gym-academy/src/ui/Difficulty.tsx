const LABEL = ['', 'Iniciante', 'Intermediário', 'Avançado'];
export function Difficulty({ value, showLabel = false }: { value: 1 | 2 | 3; showLabel?: boolean }) {
  return (
    <span className="diff" title={`Dificuldade técnica: ${LABEL[value]}`} aria-label={`Dificuldade técnica: ${LABEL[value]}`}>
      {[1, 2, 3].map((i) => (
        <i key={i} className={i <= value ? 'on' : ''} />
      ))}
      {showLabel && <em>{LABEL[value]}</em>}
    </span>
  );
}
