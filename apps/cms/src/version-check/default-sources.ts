import type { VersionSource } from './types'

const endoflife = (product: string, track: VersionSource['track'] = 'latest'): VersionSource => ({
  provider: 'endoflife',
  product,
  track,
})

const github = (product: string, pattern?: string): VersionSource => ({
  provider: 'github',
  product,
  pattern,
})

// Universal Blue images are rebuilt weekly and titled "...: Stable (F45.20261221)";
// the site lists the Fedora release they are based on.
const FEDORA_BASE = String.raw`\(F(\d+)\.`

/**
 * Initial version sources by distro slug. Applied once: by a migration to
 * existing distros (add_version_checks, or a later one for sources added since)
 * and by the seed to new ones. After that the `versionSource` field in the CMS is authoritative.
 */
export const DEFAULT_VERSION_SOURCES: Readonly<Record<string, VersionSource>> = {
  ubuntu: endoflife('ubuntu', 'lts'),
  kubuntu: endoflife('ubuntu', 'lts'),
  xubuntu: endoflife('ubuntu', 'lts'),
  lubuntu: endoflife('ubuntu', 'lts'),
  'linux-mint': endoflife('linuxmint'),
  debian: endoflife('debian'),
  fedora: endoflife('fedora'),
  'pop-os': endoflife('pop-os'),
  'mx-linux': endoflife('mxlinux'),
  'opensuse-leap': endoflife('opensuse'),
  nixos: endoflife('nixos'),
  'red-hat-enterprise-linux': endoflife('rhel'),
  'rocky-linux': endoflife('rocky-linux'),
  'almalinux-os': endoflife('almalinux'),
  centos: endoflife('centos-stream'),
  tails: endoflife('tails'),
  'alpine-linux': endoflife('alpine-linux'),
  'slackware-linux': endoflife('slackware'),
  antix: endoflife('antix'),
  mageia: endoflife('mageia'),
  'devuan-gnu-linux': endoflife('devuan'),
  'arch-linux': { provider: 'archlinux' },
  cachyos: { provider: 'cachyos' },
  'talos-linux': github('siderolabs/talos'),
  zimaos: github('IceWhaleTech/ZimaOS'),
  omarchy: github('basecamp/omarchy'),
  'vanilla-os': github('Vanilla-OS/os'),
  minios: github('minios-linux/minios-live'),
  anduinos: github('Anduin2017/AnduinOS'),
  bazzite: github('ublue-os/bazzite', FEDORA_BASE),
  aurora: github('ublue-os/aurora', FEDORA_BASE),
}
