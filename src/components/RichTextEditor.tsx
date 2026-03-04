import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect } from 'react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const RichTextEditor = ({ value, onChange, placeholder, className }: RichTextEditorProps) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: {
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
      }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none focus:outline-none min-h-[80px] text-sm',
      },
    },
  });

  // Update content if value changes externally (e.g. from AI generation)
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [value, editor]);

  if (!editor) {
    return null;
  }

  return (
    <div className={`relative bg-slate-950/40 border border-slate-800/50 rounded-2xl overflow-hidden transition-all focus-within:border-yellow-500/30 ${className}`}>
      <div className="flex items-center gap-0.5 p-1.5 border-b border-slate-800/30 bg-slate-900/20 no-print">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-1.5 rounded-lg transition-all ${editor.isActive('bold') ? 'text-yellow-500 bg-yellow-500/10' : 'text-slate-600 hover:text-slate-400 hover:bg-slate-800/50'}`}
          title="加粗"
        >
          <i className="fas fa-bold text-[10px]"></i>
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-1.5 rounded-lg transition-all ${editor.isActive('italic') ? 'text-yellow-500 bg-yellow-500/10' : 'text-slate-600 hover:text-slate-400 hover:bg-slate-800/50'}`}
          title="斜體"
        >
          <i className="fas fa-italic text-[10px]"></i>
        </button>
        <div className="w-px h-3 bg-slate-800/50 mx-1"></div>
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-1.5 rounded-lg transition-all ${editor.isActive('bulletList') ? 'text-yellow-500 bg-yellow-500/10' : 'text-slate-600 hover:text-slate-400 hover:bg-slate-800/50'}`}
          title="項目符號"
        >
          <i className="fas fa-list-ul text-[10px]"></i>
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-1.5 rounded-lg transition-all ${editor.isActive('orderedList') ? 'text-yellow-500 bg-yellow-500/10' : 'text-slate-600 hover:text-slate-400 hover:bg-slate-800/50'}`}
          title="編號列表"
        >
          <i className="fas fa-list-ol text-[10px]"></i>
        </button>
      </div>
      <div className="p-4">
        <EditorContent editor={editor} />
      </div>
      {editor.isEmpty && placeholder && (
        <div className="absolute top-[52px] left-4 pointer-events-none text-slate-700 text-sm italic">
          {placeholder}
        </div>
      )}
    </div>
  );
};

export default RichTextEditor;
