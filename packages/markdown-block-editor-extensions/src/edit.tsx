import { InternalBlockEditor } from "@kurage/markdown-block-editor/src/kurage/edit";
import { createWordPressServiceContexts, useWordPressComponentViewModels, useWordPressProperties } from "@kurage/markdown-block-editor/src/kurage/use-wordpress";
import { ContextProviders } from "@kurage/markdown-react-editor";

import { Spinner } from "@wordpress/components";

export const Edit = ({ attributes, setAttributes, ...props }: any) =>
{
    const { clientId } = props;
    const properties = useWordPressProperties(clientId, attributes);
    const builder = createWordPressServiceContexts({ attributes, setAttributes, ...props });
    const componentViewModels = useWordPressComponentViewModels();

    if(!properties || !componentViewModels)
    {
        return <p>Context Services loading</p>
    }

    return (
        <ContextProviders
            contextData={properties}
            contextServiceBuilder={builder}
            viewModels={componentViewModels}
            clientId={clientId}
            blockEditorProps={props}
            loadingComponent={() => <Spinner />} >
            <InternalBlockEditor />
        </ContextProviders>
    );
    
}
