import { h, type FunctionalComponent, type VNodeChild } from 'vue';
import { parseInline, type Inline } from '../../parsers/markdown';

function render(node: Inline): VNodeChild {
  switch (node.kind) {
    case 'text':
      return node.text;
    case 'code':
      return h('code', node.text);
    case 'pr':
      return h('span', { class: 'pr-badge' }, 'PR');
    case 'strong':
      return h('strong', { class: 'font-semibold' }, node.children.map(render));
    case 'em':
      return h('em', node.children.map(render));
    case 'strike':
      return h('s', node.children.map(render));
  }
}

/** One line of vault markdown as real elements — text is always escaped, never raw HTML. */
const InlineMarkdown: FunctionalComponent<{ text: string }> = props =>
  parseInline(props.text).map(render);
InlineMarkdown.props = ['text'];

export default InlineMarkdown;
