export default function Avatar({ employee, size = 'normal' }) {
  return (
    <span className={`avatar avatar-${employee.color || 'blue'} avatar-${size}`} aria-hidden="true">
      {employee.initials}
    </span>
  )
}
