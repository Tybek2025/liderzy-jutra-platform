export const defaultClasses = {
  codeBlock: `
      [&_pre]:my-3
      [&_pre]:overflow-x-auto
      [&_pre]:rounded-md
      [&_pre]:bg-neutral-900
      [&_pre]:p-4
      [&_pre]:text-sm
      [&_pre]:text-neutral-100
      [&_pre_code]:bg-transparent
      [&_pre_code]:p-0
      [&_code:not(pre_code)]:rounded-sm
      [&_code:not(pre_code)]:border
      [&_code:not(pre_code)]:border-neutral-700
      [&_code:not(pre_code)]:bg-neutral-800
      [&_code:not(pre_code)]:px-1.5
      [&_code:not(pre_code)]:py-0.5
      [&_code:not(pre_code)]:font-mono
      [&_code:not(pre_code)]:text-[0.9em]
      [&_code:not(pre_code)]:text-neutral-100
      [&_code:not(pre_code)]:before:content-none
      [&_code:not(pre_code)]:after:content-none
    `,
  ul: `
      [&>div>ul]:list-disc
      [&>div>ul]:pl-5
      [&>div>ul>li>p]:inline
      [&>div>ul>li>p]:text-neutral-900
      [&_ul]:list-disc
      [&_[contenteditable='true']>ul>li]:pl-0
      [&_[contenteditable='true']>ul>li_ul_li]:pl-4
      [&_[contenteditable='false']>ul>li]:pl-4
      [&_[contenteditable='false']>ul>li_ul_li]:pl-4
      [&_ul>li]:marker:text-[#6C5CFF]
      [&_ul>li>p]:inline
      [&_ul>li>p]:text-neutral-900
    `,
  ol: `
      [&>div>ol]:list-decimal
      [&>div>ol]:list-inside
      [&>div>ol>li>p]:inline
      [&>div>ol>li>ol]:pl-4
      [&_ol>li>ol]:pl-4
    `,
  taskList: "[&_[data-type='taskList']]:list-none [&_[data-type='taskList']]:pl-0",
};

export const contentVariantClasses = {
  wrapper: "text-[#2E1C2E]",
  layout: `
      [&_.ProseMirror]:space-y-3.5
      [&_.ProseMirror]:text-[15px]
      [&_.ProseMirror]:leading-[1.7]
      [&_.ProseMirror]:text-[#2E1C2E]/90
      sm:[&_.ProseMirror]:text-base
      [&_.ProseMirror>p]:my-3.5
      [&_.ProseMirror>h1]:mt-7
      [&_.ProseMirror>h1]:mb-3
      [&_.ProseMirror>h1]:border-b
      [&_.ProseMirror>h1]:border-[#EAE2F5]
      [&_.ProseMirror>h1]:pb-2
      [&_.ProseMirror>h1]:text-2xl
      [&_.ProseMirror>h1]:font-bold
      [&_.ProseMirror>h1]:tracking-tight
      [&_.ProseMirror>h1]:text-[#2E1C2E]
      [&_.ProseMirror>h2]:mt-6
      [&_.ProseMirror>h2]:mb-2.5
      [&_.ProseMirror>h2]:border-l-4
      [&_.ProseMirror>h2]:border-[#6C5CFF]
      [&_.ProseMirror>h2]:pl-3
      [&_.ProseMirror>h2]:text-xl
      [&_.ProseMirror>h2]:font-bold
      [&_.ProseMirror>h2]:tracking-tight
      [&_.ProseMirror>h2]:text-[#2E1C2E]
      [&_.ProseMirror>h3]:mt-5
      [&_.ProseMirror>h3]:mb-2
      [&_.ProseMirror>h3]:text-lg
      [&_.ProseMirror>h3]:font-semibold
      [&_.ProseMirror>h3]:text-[#3C22A9]
      [&_.ProseMirror>ul]:my-3.5
      [&_.ProseMirror>ul]:space-y-2
      [&_.ProseMirror>ol]:my-3.5
      [&_.ProseMirror>ol]:space-y-2
      [&_.ProseMirror_li]:leading-[1.65]
      [&_.ProseMirror_strong]:font-semibold
      [&_.ProseMirror_strong]:text-[#2E1C2E]
      [&_.ProseMirror_blockquote]:my-5
      [&_.ProseMirror_blockquote]:rounded-r-xl
      [&_.ProseMirror_blockquote]:border-l-4
      [&_.ProseMirror_blockquote]:border-[#6C5CFF]
      [&_.ProseMirror_blockquote]:bg-[#F7F4FF]
      [&_.ProseMirror_blockquote]:px-5
      [&_.ProseMirror_blockquote]:py-3.5
      [&_.ProseMirror_blockquote]:not-italic
      [&_.ProseMirror_blockquote]:text-[#2E1C2E]
      [&_.ProseMirror_hr]:my-6
      [&_.ProseMirror_hr]:border-[#EAE2F5]
      [&_.ProseMirror_iframe]:my-5
      [&_.ProseMirror_iframe]:aspect-video
      [&_.ProseMirror_iframe]:w-full
      [&_.ProseMirror_iframe]:rounded-xl
      [&_.ProseMirror_table]:my-5
      [&_.ProseMirror_table]:w-full
      [&_.ProseMirror_table]:overflow-x-auto
      [&_.ProseMirror_table]:rounded-xl
      [&_.ProseMirror_th]:bg-[#F7F4FF]
      [&_.ProseMirror_th]:text-[#2E1C2E]
      [&_.ProseMirror_th]:font-semibold
      [&_.ProseMirror_th]:px-3
      [&_.ProseMirror_th]:py-2
      [&_.ProseMirror_td]:px-3
      [&_.ProseMirror_td]:py-2
      [&_.ProseMirror_td]:border-t
      [&_.ProseMirror_td]:border-[#EAE2F5]
    `,
  links: "[&_a]:font-medium [&_a]:text-[#3C22A9] [&_a]:underline [&_a]:decoration-[#3C22A9]/40 [&_a]:underline-offset-2 hover:[&_a]:decoration-[#3C22A9]",
  ...defaultClasses,
};

export const newsVariantClasses = {
  wrapper: "",
  layout: "",
  links: "",
  ...defaultClasses,
};
export const articleVariantClasses = newsVariantClasses;
