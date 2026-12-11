// The client went away: nobody reads the answer, so skip the 500 and its log line (499 as in nginx).
export const CLIENT_CLOSED = 499

export async function answer(request: Request, handle: () => Promise<Response>): Promise<Response> {
  try {
    return await handle()
  } catch (error) {
    if (request.signal.aborted) return new Response(null, { status: CLIENT_CLOSED })
    throw error
  }
}
