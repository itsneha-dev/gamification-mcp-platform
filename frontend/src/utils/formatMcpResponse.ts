
export const formatMcpResponse = (result: any) => {
  if (result?.structuredContent) {
    return result.structuredContent;
  }

  if (!result?.content) {
    return result;
  }

  return result.content.map((item: any) => {
    if (item.type === "text") {
      const text = item.text;

      try {
        return JSON.parse(text);
      } catch {
        return text;
      }
    }

    return item;
  });
};
