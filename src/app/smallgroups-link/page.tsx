import {notFound} from 'next/navigation'
import {settings} from '@/lib/smallgroups-link'
import Issue from './issue'
export const dynamic='force-dynamic'
export default function Page(){if(!settings())notFound();return <main className="mx-auto max-w-xl p-8"><h1 className="text-3xl font-bold">Connect to Harvesters Smallgroups</h1><p className="my-6">Sign in to Academy first. Creating a code lets you share your identity and required course certificate status with your verified Smallgroups account. Only paste it into Smallgroups.</p><Issue/></main>}