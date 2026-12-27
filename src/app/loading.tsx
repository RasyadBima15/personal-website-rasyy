import { PipelineLoader } from '@/components/pipeline-loader';
import { ScrollToHash } from '@/components/scroll-to-hash';

export default function Loading() {
  return (
    <>
      <PipelineLoader />
      <ScrollToHash />
    </>
  );
}
