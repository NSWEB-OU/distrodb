import * as migration_20260815_153039_initial from './20260815_153039_initial'
import * as migration_20260815_172657_changelog from './20260815_172657_changelog'
import * as migration_20260908_131049_add_distro_verified from './20260908_131049_add_distro_verified'
import * as migration_20261223_100308_add_version_checks from './20261223_100308_add_version_checks'
import * as migration_20261224_010839_payload_3_97 from './20261224_010839_payload_3_97'
import * as migration_20261224_022217_add_posts from './20261224_022217_add_posts'
import * as migration_20261225_001301_add_cachyos_version_source from './20261225_001301_add_cachyos_version_source'

export const migrations = [
  {
    up: migration_20260815_153039_initial.up,
    down: migration_20260815_153039_initial.down,
    name: '20260815_153039_initial',
  },
  {
    up: migration_20260815_172657_changelog.up,
    down: migration_20260815_172657_changelog.down,
    name: '20260815_172657_changelog',
  },
  {
    up: migration_20260908_131049_add_distro_verified.up,
    down: migration_20260908_131049_add_distro_verified.down,
    name: '20260908_131049_add_distro_verified',
  },
  {
    up: migration_20261223_100308_add_version_checks.up,
    down: migration_20261223_100308_add_version_checks.down,
    name: '20261223_100308_add_version_checks',
  },
  {
    up: migration_20261224_010839_payload_3_97.up,
    down: migration_20261224_010839_payload_3_97.down,
    name: '20261224_010839_payload_3_97',
  },
  {
    up: migration_20261224_022217_add_posts.up,
    down: migration_20261224_022217_add_posts.down,
    name: '20261224_022217_add_posts',
  },
  {
    up: migration_20261225_001301_add_cachyos_version_source.up,
    down: migration_20261225_001301_add_cachyos_version_source.down,
    name: '20261225_001301_add_cachyos_version_source',
  },
]
