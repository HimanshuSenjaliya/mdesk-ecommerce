/** Inline message. type: 'error' | 'success'. Renders nothing when there is no text. */
export default function Alert({ type = 'error', children }) {
  if (!children) return null;
  return <p className={type === 'error' ? 'err' : 'ok'} role={type === 'error' ? 'alert' : 'status'}>{children}</p>;
}
