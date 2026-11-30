export interface IPost {
    posts: Post[];
    total: number;
    skip:  number;
    limit: number;
}

export interface Post {
    id:        number;
    title:     string;
    body:      string;
    tags:      string[];
    reactions: Reactions;
    views:     number;
    userId:    number;
}

export interface Reactions {
    likes:    number;
    dislikes: number;
}

export interface IPostForm {
    title:     string;
    body:      string;
    tags?:      string[];
    reactions: {
        likes: 0,
        dislikes: 0
    };
    views:     0;
    userId:    number;
}

export interface UpdatePostForm extends Partial<IPostForm> {}

export interface DeletedPost extends Post {
    isDeleted: boolean;
    deletedOn: Date;
}