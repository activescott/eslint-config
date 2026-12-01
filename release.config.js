export default {
  // https://github.com/semantic-release/semantic-release
  // The default angular preset ignores `feat!:` headers, so a breaking change written that way releases nothing.
  preset: "conventionalcommits",
  branches: [
    "+([0-9])?(.{+([0-9]),x}).x",
    "master",
    "next",
    "next-major",
    { name: "beta", prerelease: true },
    { name: "alpha", prerelease: true },
  ],
}
