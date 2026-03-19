export interface Quote {
    id: number;
    text: string;
    author_id: number | null;
    category_id: number | null;
    source: string | null;
    language: string;
    created_at: string;
    updated_at: string;
}

export interface Author {
    id: number;
    name: string;
    bio: string | null;
    period: string | null;
    created_at: string;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    icon: string | null;
    created_at: string;
}

export interface QuoteWithRelations extends Quote {
    author?: Author;
    category?: Category;
}