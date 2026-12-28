import Link from 'next/link'

export default function NotFound() {
  return (
    <>
      <h1>This page does not exist</h1>
      <p>
        <Link href="/">Go to the current status</Link>
      </p>
    </>
  )
}
