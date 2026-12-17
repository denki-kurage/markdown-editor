import { Button, TextControl } from "@wordpress/components";
import  { useCallback, useState } from "@wordpress/element";
import { ogpGenerator } from "@kurage/markdown-react-editor";
import { store as noticesStore } from "@wordpress/notices";
import { useDispatch } from "@wordpress/data";
import { AddBlogCardParams, MarkdownCore } from "@kurage/markdown-core";
import { useMarkdownCoreInstance, useTranslator } from "@kurage/markdown-react-editor";



const BlogCardGenerator = ({ onExecuted }: { onExecuted: () => void}) =>
{
    const __ = useTranslator();
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { createErrorNotice } = useDispatch(noticesStore);
    const markdownCore = useMarkdownCoreInstance();


    const updateState = (url: string) =>
    {
        setUrl(url);
        setError('');
    }

    const addBlogCard = useCallback(async () =>
    {
        setLoading(true);

        try
        {
            const ogp = await ogpGenerator.add(url);
            const originUrl = url;

            if(ogp)
            {
                ogp.url = ogp?.url ?? originUrl;
                const { type, title, url, image } = ogp;

                if(!title || !url)
                {
                    throw new Error(__('title or url is empty', 'markdown-block-editor'));
                }

                const p: AddBlogCardParams = { url, title, image };
                markdownCore?.createCommandCollection().execute('markdown:add-blog-card', p);
                onExecuted();
            }
        }
        catch(e: any)
        {
            const em = e.message ?? __('blog card load error', 'markdown-block-editor');
            setError(em);
            createErrorNotice(em, { type: 'snackbar' })
        }

        setLoading(false);
    }, [url, __, markdownCore, onExecuted, createErrorNotice]);

    const style = error ? { borderColor: 'red', borderStyle: 'solid', borderWidth: 1 } : {};

    return (
        <>
            <TextControl value={url} onChange={updateState} style={style} help={error}  />

            <Button variant="primary" disabled={loading} onClick={() => addBlogCard()}>
                { __('Add blog card', 'markdown-block-editor') }
            </Button>
        </>
    )
}

export default BlogCardGenerator;