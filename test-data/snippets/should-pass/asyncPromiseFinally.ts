export async function cleanup(work: Promise<void>): Promise<void> {
  // eslint-disable-next-line unicorn/prefer-await
  await work.finally(async () => {
    await Promise.resolve()
  })
}
