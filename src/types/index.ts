export interface Quote {
    id: number;
    text: string;
    author: {
        name: string;
    };
    category?: {
        name: string;
        slug?: string;
    };
}