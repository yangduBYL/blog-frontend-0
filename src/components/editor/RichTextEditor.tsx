import { useEffect, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { Bold, ImageIcon, Italic, Link2, List, ListOrdered } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { adminApi } from '@/lib/api'

const EditorImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      src: { default: null },
      alt: { default: null },
      title: { default: null },
    }
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'img',
      {
        ...HTMLAttributes,
        class: 'editor-image',
        referrerpolicy: 'no-referrer',
        loading: 'lazy',
      },
    ]
  },
})

interface RichTextEditorProps {
  content: string
  onChange: (content: string) => void
}

export function RichTextEditor({ content, onChange }: RichTextEditorProps) {
  const skipExternalSync = useRef(false)

  const editor = useEditor({
    extensions: [
      StarterKit,
      EditorImage.configure({ inline: false, allowBase64: false }),
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: '开始写作...' }),
    ],
    content: content || '',
    onUpdate: ({ editor: e }) => {
      skipExternalSync.current = true
      onChange(e.getHTML())
    },
  })

  // 仅在外部数据变更（如加载文章）时同步，避免覆盖编辑器内刚插入的图片
  useEffect(() => {
    if (!editor || skipExternalSync.current) {
      skipExternalSync.current = false
      return
    }
    const current = editor.getHTML()
    const next = content || ''
    const isEmpty = (html: string) => !html || html === '<p></p>'
    if (!isEmpty(next) && next !== current) {
      editor.commands.setContent(next, { emitUpdate: false })
    } else if (isEmpty(next) && !isEmpty(current)) {
      editor.commands.clearContent(true)
    }
  }, [content, editor])

  const uploadImage = async () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file || !editor) return
      try {
        const res = await adminApi.upload(file)
        const url = res.data.url
        if (!url || (!url.startsWith('http') && !url.startsWith('/'))) {
          alert('上传返回的图片地址无效')
          return
        }
        editor.chain().focus().setImage({ src: url, alt: file.name }).run()
        skipExternalSync.current = true
        onChange(editor.getHTML())
      } catch (err) {
        const message = err instanceof Error ? err.message : '图片上传失败'
        alert(message)
      }
    }
    input.click()
  }

  if (!editor) {
    return (
      <div className="flex h-80 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-card)]">
        <span className="text-sm text-[var(--color-muted-foreground)]">编辑器加载中...</span>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)]">
      <div className="flex flex-wrap gap-1 border-b border-[var(--color-border)] p-2">
        <Button
          type="button"
          variant={editor.isActive('bold') ? 'default' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('italic') ? 'default' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('bulletList') ? 'default' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('orderedList') ? 'default' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={uploadImage}>
          <ImageIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            const url = window.prompt('输入链接 URL')
            if (url) editor.chain().focus().setLink({ href: url }).run()
          }}
        >
          <Link2 className="h-4 w-4" />
        </Button>
      </div>
      <EditorContent editor={editor} className="prose editor-content max-w-none p-4" />
    </div>
  )
}
