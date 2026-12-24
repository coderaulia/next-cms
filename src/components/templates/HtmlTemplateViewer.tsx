'use client';

import { templateAsset } from '@/config/template-asset';

type Props = {
  src: string;
  title?: string;
};

export function HtmlTemplateViewer({ src, title = 'Template Preview' }: Props) {
  return (
    <iframe
      src={templateAsset(src)}
      title={title}
      style={{
        width: '100%',
        height: '100%',
        border: 'none',
        display: 'block'
      }}
      loading="lazy"
    />
  );
}
