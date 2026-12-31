import { createFileRoute } from '@tanstack/react-router'

// The plain address opens the channel menu. Its Start button leads to /home.
export const Route = createFileRoute('/')({
  server: { handlers: { GET: () => new Response(null, { status: 302, headers: { Location: '/menu/' } }) } },
})
