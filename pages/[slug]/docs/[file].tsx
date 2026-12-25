import DocsPage from '@/components/docs/DocsPage';
import { getDocsProps } from '@/lib/docs-props';
import type { GetStaticPaths, GetStaticProps } from 'next';

export default DocsPage;

export const getStaticProps: GetStaticProps = ({ params }) =>
  getDocsProps(String(params?.slug), String(params?.file));

export const getStaticPaths: GetStaticPaths = () => ({
  paths: [],
  fallback: 'blocking',
});
