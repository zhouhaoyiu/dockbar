import type { Code } from '../src/types/lang'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import CodeBox from '../src/components/CodeBox.vue'

enableAutoUnmount(afterEach)

function mountCodeBox(codes: Code[]) {
  return mount(CodeBox, {
    props: { codes, radius: 12 },
    global: {
      stubs: {
        highlightjs: { props: ['code'], template: '<code>{{ code }}</code>' },
      },
    },
  })
}

describe('playground code box', () => {
  it('shows a single snippet without tabs', () => {
    const wrapper = mountCodeBox([{ lang: 'html', code: '<dock-wrapper></dock-wrapper>' }])

    expect(wrapper.find('.lang-tab').exists()).toBe(false)
    expect(wrapper.get('main').text()).toBe('<dock-wrapper></dock-wrapper>')
  })

  it('keeps the selected tab and installation command in sync', async () => {
    const wrapper = mountCodeBox([
      { lang: 'pnpm', title: 'PNPM', code: 'pnpm i dockbar' },
      { lang: 'npm', title: 'NPM', code: 'npm i dockbar --save' },
    ])
    const tabs = wrapper.findAll('.lang-tab')

    function expectSelection(title: string, command: string) {
      const active = wrapper.findAll('.lang-tab--active')
      expect(active.map(tab => tab.text())).toEqual([title])
      expect(wrapper.get('main').text()).toBe(command)
    }

    expect(tabs.map(tab => tab.text())).toEqual(['PNPM', 'NPM'])
    expectSelection('PNPM', 'pnpm i dockbar')

    await tabs[1].trigger('click')
    expectSelection('NPM', 'npm i dockbar --save')

    await tabs[0].trigger('click')
    expectSelection('PNPM', 'pnpm i dockbar')
  })
})
