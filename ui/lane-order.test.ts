import { assert, test } from 'orca/testing'
import { laneOrder, OTHER } from './lane-order'
import type { GraphGrouping } from './graph-view'

/** Orders lanes of one node each, which dagre placed in the order given. */
const order = (grouping: GraphGrouping, keys: string[]) =>
  laneOrder(grouping, new Map(keys.map((key) => [key, [key]])), (id) => keys.indexOf(id))

/** However dagre placed the folders, their lanes come out in the order given. */
const sorted = (folders: string[]) => {
  for (let shift = 0; shift < folders.length; shift++) {
    const placed = [...folders.slice(shift), ...folders.slice(0, shift)]
    assert.deepEqual(order('folder', placed), folders)
    assert.deepEqual(order('folder', placed.reverse()), folders)
  }
}

test('folder lanes are sorted by path, not by where dagre placed them', () => {
  assert.deepEqual(order('folder', ['models/2_intermediate', 'models/1_staging', 'models/0_sources', 'models/4_products', 'models/3_core']), [
    'models/0_sources',
    'models/1_staging',
    'models/2_intermediate',
    'models/3_core',
    'models/4_products'
  ])
})

test('folder lanes sort numbers by value and _folders first', () => {
  sorted(['models/_agnostic', 'models/2_x', 'models/10_x', 'models/marts'])
})

test('a folder lane comes right before its sub-folders', () => {
  sorted(['models/core', 'models/core/a', 'models/core/b', 'models/core_v2', 'models/core-legacy'])
})

test('folder lanes whose names differ only in zeros or case have one order', () => {
  sorted(['models/01_x', 'models/01_x/b', 'models/1_x', 'models/1_x/a'])
  sorted(['models/core', 'models/Core'])
})

test('nodes without a group are the last lane', () => {
  assert.deepEqual(order('folder', [OTHER, 'models/b', 'models/a']), ['models/a', 'models/b', OTHER])
  assert.deepEqual(order('tag', [OTHER, 'b', 'a']), ['b', 'a', OTHER])
})

test('other groupings keep the order dagre placed their lanes in', () => {
  for (const grouping of ['tag', 'schema', 'owner', 'package', 'meta:team'] as const) {
    assert.deepEqual(order(grouping, ['2_b', '10_c', '1_a']), ['2_b', '10_c', '1_a'])
  }
})
