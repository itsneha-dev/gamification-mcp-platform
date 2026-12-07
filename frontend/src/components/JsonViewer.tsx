import { useState } from "react";

interface Props {
  data: unknown;
}

export default function JsonViewer({ data }: Props) {
  const [copied, setCopied] = useState(false);

  const json = JSON.stringify(data, null, 2);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(json);
    setCopied(true);

    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="json-viewer">
      <div className="json-header">
        <div>
          <span className="json-dot" />
          <strong>JSON Response</strong>
          <span className="json-format">Formatted</span>
        </div>

        <button className="copy-button" onClick={handleCopy}>
          {copied ? "Copied!" : "Copy JSON"}
        </button>
      </div>

      <pre className="json-content">
        <code>{json}</code>
      </pre>
    </div>
  );
}
