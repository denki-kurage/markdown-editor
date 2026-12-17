import { useEffect, useState, memo, useMemo } from "@wordpress/element";
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import { PanelBody, Spinner } from '@wordpress/components';

import AppToolbars from './components/AppToolbars';

import { ContextProviders, ControlForms, SettingForms, useTokenEditors, EditorPage, IContextServices, useTranslator } from '@kurage/markdown-react-editor';
//import Prism from 'prismjs'

import '@kurage/markdown-react-editor/editor.css';
import './editor.scss';
import { __ } from '@wordpress/i18n';
import { createWordPressServiceContexts, useWordPressComponentViewModels, useWordPressProperties } from "./use-wordpress";
import { useMarkdownEditorStateContext } from "@kurage/markdown-react-editor";
import { useMarkdownEditorAttributeContext } from "@kurage/markdown-react-editor";
import { MarkdownCoreReadyGuard, useMarkdownCoreContext, useMarkdownCoreSessionInternal } from "@kurage/markdown-react-editor";
import { ISnippet } from "@kurage/markdown-core";
import { applyFilters } from "@wordpress/hooks";
import { MarkdownEditorComponent } from "@kurage/markdown-react-editor";
import { MonacoEditor } from "@kurage/markdown-react-editor";

const str = `
| fruits | price | color  | pr |
|--------|-------|--------|----|
| apple  | 200   | red | 1  |
 grape  | 1200  | purple | 22 |
| banana | 160   | yellow | 3  |ff
| melon  | 2000  | green  | 51 |
`;



const Edit = ({ attributes, setAttributes, ...props }: any) =>
{
	const { clientId } = props;
	const properties = useWordPressProperties(clientId, attributes);
	const contextServices = createWordPressServiceContexts({ attributes, setAttributes, ...props });
	const componentViewModels = useWordPressComponentViewModels();

	if(!properties || !componentViewModels || !contextServices)
	{
		return <p>{__('Context Services loading', 'markdown-block-editor')}</p>
	}

	return (
		<ContextProviders
			contextData={properties}
			contextServices={contextServices}
			clientId={clientId}
			blockEditorProps={props}
			viewModels={componentViewModels}
			loadingComponent={<Spinner />} >
			<InternalBlockEditor contextServices={contextServices} />
		</ContextProviders>
	);
	
};

const EditMemo = memo(Edit);

export default EditMemo;


export const InternalBlockEditor = ({ contextServices }: { contextServices: IContextServices }) =>
{
	const { editorState, blockEditorProps } = useMarkdownEditorStateContext();
	const { isSelected } = blockEditorProps;
  	const className = editorState.maximized && isSelected ? 'block-editor-maximizer' : '';
	return (
		<div { ...useBlockProps({ className }) }>
			<div className="wp-block-kurage-worker-markdown-block-editor-label">Markdown Block Editor</div>
			<EditorPanel contextServices={contextServices} />
		</div>
	)
}

const EditorPanel = ({ contextServices }: { contextServices: IContextServices }) =>
{
	const { editHeight } = useMarkdownEditorAttributeContext();
	const tokenEditors = useTokenEditors();

	return (
		<>
			<MarkdownCoreReadyGuard>
				<ControlPanelInspector />
				<AppToolbars />
			</MarkdownCoreReadyGuard>
 
 			<EditorPage contextServices={contextServices} />

			<MarkdownCoreReadyGuard>
				<InspectorControls>
					{ tokenEditors }
				</InspectorControls>
			</MarkdownCoreReadyGuard>
			
		</>
	)
}

const ControlPanelInspector = () =>
{
	const __ = useTranslator();
	return (
		<InspectorControls>
			<PanelBody title={__('Control Panel', 'markdown-block-editor')}>
				<ControlForms />
			</PanelBody>
			<PanelBody title={__('Settings Panel', 'markdown-block-editor')}>
				<SettingForms />
			</PanelBody>
		</InspectorControls>
	)
}
