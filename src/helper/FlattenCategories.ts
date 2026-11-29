// Category tree ko flat list banao (children recursively), label me parent ka naam bhi
export type CategoryNode = { _id: string; name: string; slug?: string; children?: CategoryNode[] };

export const flattenCategories = (nodes: CategoryNode[] = [], parentPath = ""): { value: string; label: string }[] =>
    nodes.flatMap((c) => {
        const label = parentPath ? `${parentPath} › ${c.name}` : c.name;
        return [{ value: c._id, label }, ...flattenCategories(c.children ?? [], label)];
    });