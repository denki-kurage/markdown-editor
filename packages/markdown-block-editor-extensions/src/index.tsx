/*
import { registerBlockType } from '@wordpress/blocks';
import './style.scss';
import Edit from './edit';
import save from './save';
import metadata from './block.json';

registerBlockType( metadata.name, {
	edit: Edit,
	save,
} );
*/

import { addAction, addFilter } from '@wordpress/hooks';
import './style.scss';
import './token-viewer.scss';
import { ExtensionContexts, IFormTemplates, TokenEditorComponentItem, IContextServices } from '@kurage/markdown-react-editor';
import { ExMarkdownCore } from '@kurage/markdown-core-extensions';
import { GutenMarkdownEditorComponentAdapter } from '@kurage/markdown-block-editor/src/kurage/components/GutenMarkdownEditorComponentAdapter';
import TokenExplorer from './token-explorer';
import { ListItemEditor } from './token-editors';
import { ICommandItem, IConfigurationStorage, ISnippet, IToken, MarkdownCore } from '@kurage/markdown-core';
import { ExtensionSettings } from './ExtensionSettings';


console.log("############# bef save")
console.log("############ aft save")










const tableStyle = `
.wp-kurage {
  box-sizing: border-box;
  border-width: 1px;
  border-color: green;
  background-color: rgba(128, 128, 128, 0.5);
}
.wp-kurage.row {
  border-style: solid none solid none;
}
.wp-kurage.column {
  border-style: none solid none solid;
}
.wp-kurage.left {
  border-style: solid none solid none;
}
.wp-kurage.right {
  border-style: solid none solid none;
}
.wp-kurage.top {
  border-style: solid solid none solid !important;
}
.wp-kurage.bottom {
  border-style: none solid solid solid !important;
}
.wp-kurage.center {
  border-style: solid;
}
`

console.log("★★★★★★★★★★★★★★★★★★★★★★★★★★2", tableStyle)



class ExGutenMarkdownEditorComponentAdapter extends GutenMarkdownEditorComponentAdapter
{

	public getFormTemplates(contexts: ExtensionContexts): IFormTemplates
	{
		const t = super.getFormTemplates(contexts);
		t.ExtensionSettingComponents.push(ExtensionSettings);
		return t;
	}

	public getExtensionComponents(contexts: ExtensionContexts): TokenEditorComponentItem[]
	{
		const items = super.getExtensionComponents(contexts);
		items.push({
			type: '',
			label: 'Token Explorer',
			component: TokenExplorer
		})
		return items;
	}

	public getTokenEditorComponents(contexts: ExtensionContexts): TokenEditorComponentItem[]
	{
		const items = super.getTokenEditorComponents(contexts);
		items.push({ type: 'listItem', label: 'List Item', component: ListItemEditor });
		return items;
	}

	protected getSidebarCommandItems(contexts: ExtensionContexts): ICommandItem[]
	{
		const commands = super.getSidebarCommandItems(contexts);
		const { coreContext } = contexts;
		const core = coreContext.coreSession?.markdownCore;
		if(core instanceof ExMarkdownCore)
		{
			const cmap = core.table.getCommandsMap();
			commands.push(cmap);
		}
		return commands;
	}
}


addFilter(
	'markdown_block_editor_context_services',
	'kurage/markdown-block-editor-extensions',
	(contextServices: IContextServices) =>
	{
		return {
			...contextServices,
			createComponentAdapter: () => new ExGutenMarkdownEditorComponentAdapter(),
			createMarkdownCore: (editorContext, configurationStorage) => new ExMarkdownCore(editorContext, configurationStorage)
		} as IContextServices;
	}
)


addFilter(
	'markdown_block_editor_settings',
	'kurage/markdown-block-editor',
	(settings: JSX.Element[]) => [...settings, ExtensionSettings]
)



/*

import { IAppContext, ICommandItem, IConfigurationStorage, ISnippet, IToken, MarkdownCore } from '@kurage/markdown-core'

import TokenExplorer from './token-explorer';
import { ListItemEditor } from './token-editors';
import { ExtensionSettings } from './ExtensionSettings';
import { SnippetsSettings } from './SnippetSettings';
import { GutenMarkdownEditorComponentAdapter } from '@kurage/markdown-block-editor/src/kurage/components/GutenMarkdownEditorComponentAdapter';



*/

addFilter(
	'markdown_block_editor_editor_styles',
	'kurage/markdown-block-editor',
	(styles: string[]) =>
	{
		return [...styles, tableStyle]
	}
)



const selectedDomFromToken = (token: IToken, doc: Document) =>
{
	let currentToken: IToken | undefined = token;
	while(currentToken)
	{
		const pos = currentToken?.getPosition();
		const qs = `[data-offset][data-offset-start="${pos?.start}"][data-offset-end="${pos?.end}"]`;
		const dom = doc?.querySelectorAll(qs ?? '');
		if(dom && dom.length > 0)
		{
			return dom;
		}
		currentToken = currentToken.getParent?.();
	}
};

/** TODO: これをどうやってViewerに渡すか検討中 */
const callbacks : IMarkdownViewerCallbacks = {
	onDomChanged: (doc: any, markdown: string, getTokenContext: any) =>
	{
		doc.querySelectorAll('[data-offset]').forEach((dom: HTMLElement) => dom.addEventListener('click', e => {
			const start = parseInt(dom.getAttribute('data-offset-start') || '0');
			const end = parseInt(dom.getAttribute('data-offset-end') || '0');
			const line = parseInt(dom.getAttribute('data-line-number') || '0');
			e.stopPropagation();
			getTokenContext().setSelectionsAndToken([[start, end]]);
		}));
	},
	onHeaderInitialized: (doc: Document) =>
	{
		const style = doc.createElement('style');
		style.textContent = `
			.markdown-content-style	
			{
				.selected-token
				{
					border: dotted 2px #ffcc00;
					color: red!important;
				}
			}
		`;

		doc.head.appendChild(style);
	},
	onSingleTokenChanged: (token: IToken, doc: Document) =>
	{
		const dom = selectedDomFromToken(token, doc);

		if(dom && dom.length > 0)
		{
			// dom[0].scrollIntoView({behavior: "smooth", block: "center"});
			
			// 選択ハイライト
			dom.forEach(d => d.classList.add('selected-token'));
			// 前の選択をクリア
			return {
				dispose: () => {
					dom.forEach(d => d.classList.remove('selected-token'));
				}
			}
		}

		return {
			dispose: () => {}
		}
	}
};




