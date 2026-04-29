import Link from 'next/link'
import { ArrowRight, Database, Globe, Server } from 'lucide-react'
import { readFileSync } from 'fs'
import path from 'path'

export default function SetupPage() {
  let sql = ''
  try {
    sql = readFileSync(path.join(process.cwd(), 'lib/supabase-schema.sql'), 'utf-8')
  } catch { sql = '-- see lib/supabase-schema.sql' }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--background)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      <div style={{ maxWidth: 640, width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h1 style={{ fontSize: 36, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.8px', marginBottom: 8 }}>Configure o LonDrive</h1>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)' }}>Siga os passos abaixo para conectar ao Supabase</p>
        </div>

        {[
          {
            step: 1, icon: Database, title: 'Crie um projeto no Supabase',
            content: <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>Acesse <a href="https://supabase.com" target="_blank" style={{ color: 'var(--accent)', fontWeight: 500 }}>supabase.com</a>, crie um novo projeto e copie a URL e a Anon Key do projeto.</p>
          },
          {
            step: 2, icon: Server, title: 'Configure as variáveis de ambiente',
            content: (
              <div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 12 }}>Edite o arquivo <code style={{ background: 'var(--surface-secondary)', padding: '2px 6px', borderRadius: 4, fontSize: 13 }}>.env.local</code> com suas credenciais:</p>
                <pre style={{ background: '#111827', color: '#e5e7eb', padding: 16, borderRadius: 10, fontSize: 12, overflow: 'auto', lineHeight: 1.6 }}>{`NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...`}</pre>
              </div>
            )
          },
          {
            step: 3, icon: Globe, title: 'Execute o SQL no Supabase',
            content: (
              <div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 12 }}>No painel do Supabase, vá em <strong>SQL Editor</strong> e execute:</p>
                <pre style={{ background: '#111827', color: '#e5e7eb', padding: 16, borderRadius: 10, fontSize: 11, overflow: 'auto', maxHeight: 300, lineHeight: 1.6 }}>{sql}</pre>
              </div>
            )
          }
        ].map(({ step, icon: Icon, title, content }) => (
          <div key={step} className="card" style={{ padding: 24, marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={18} color="white" />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-tertiary)', letterSpacing: '0.05em' }}>PASSO {step}</p>
                <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginTop: 2 }}>{title}</p>
              </div>
            </div>
            {content}
          </div>
        ))}

        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 28px', background: '#111827', color: 'white', borderRadius: 12, textDecoration: 'none', fontSize: 15, fontWeight: 600 }}>
            Abrir o LonDrive <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  )
}
