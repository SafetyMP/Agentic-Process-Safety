/** Keep nested fields visible without requiring a JSON reader. */
export function TraceFields({ values, className = '' }: { values: object; className?: string }) {
  return <dl className={'trace-fields ' + className}>{Object.entries(values).map(([key, value]) =>
    <div key={key}><dt>{key}</dt>
      <dd>{value && typeof value === 'object' ? <TraceFields values={value}/> : value === '' ? 'Empty' : String(value)}</dd>
    </div>)}</dl>;
}
