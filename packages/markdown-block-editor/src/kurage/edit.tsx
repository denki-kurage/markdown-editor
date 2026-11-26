import { useEffect, useState, memo, useMemo } from "@wordpress/element";
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import { PanelBody, Spinner } from '@wordpress/components';

import AppToolbars from './components/AppToolbars';
import { useEditorInterlocking } from '@kurage/markdown-react-editor/components/useEditorInterlocking';

import { ContextProviders, ControlForms, SettingForms, useExtensionContexts, useMarkdownEditorComponentAdapter, useSideToolbar, useTokenEditors } from '@kurage/markdown-react-editor';
//import Prism from 'prismjs'

import './editor.scss';
import { MarkdownViewer } from '@kurage/markdown-react-editor'
import { __ } from '@wordpress/i18n';
import { createWordPressServiceContexts, useWordPressComponentViewModels, useWordPressProperties } from "./use-wordpress";
import { useMarkdownEditorStateContext } from "@kurage/markdown-react-editor";
import { useMarkdownEditorAttributeContext } from "@kurage/markdown-react-editor";
import { MarkdownCoreReadyGuard, useMarkdownCoreContext, useMarkdownCoreSessionInternal } from "@kurage/markdown-react-editor";
import { ISnippet } from "@kurage/markdown-core";
import { applyFilters } from "@wordpress/hooks";
import { MarkdownEditorComponent } from "@kurage/markdown-react-editor";
import { MonacoEditor } from "@kurage/markdown-react-editor";
import { TestPage } from "@kurage/markdown-react-editor/components/editor-components";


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
		return <p>Context Services loading</p>
	}

	return (
		<ContextProviders
			contextData={properties}
			contextServices={contextServices}
			clientId={clientId}
			blockEditorProps={props}
			viewModels={componentViewModels}
			loadingComponent={<Spinner />} >
			<InternalBlockEditor />
		</ContextProviders>
	);
	
};

const EditMemo = memo(Edit);

export default EditMemo;


export const InternalBlockEditor = () =>
{
	const { editorState, blockEditorProps } = useMarkdownEditorStateContext();
	const { isSelected } = blockEditorProps;
  	const className = editorState.maximized && isSelected ? 'block-editor-maximizer' : '';
	return (
		<div { ...useBlockProps({ className }) }>
			<div className="wp-block-kurage-worker-markdown-block-editor-label">Markdown Block Editor</div>
			<EditorPanel />
		</div>
	)
}

const EditorPanel = () =>
{
	const { editHeight } = useMarkdownEditorAttributeContext();
	const tokenEditors = useTokenEditors();
	const sideToolbars = useSideToolbar();

	console.log(sideToolbars)

	return (
		<>
			<MarkdownCoreReadyGuard>
				<ControlPanelInspector />
				<AppToolbars />
			</MarkdownCoreReadyGuard>
 
 			<TestPage />

			<MarkdownCoreReadyGuard>
				<InspectorControls>
					{ sideToolbars }
				</InspectorControls>
				<InspectorControls>
					{ tokenEditors }
				</InspectorControls>
			</MarkdownCoreReadyGuard>
			
		</>
	)
}

const ControlPanelInspector = () =>
{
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


