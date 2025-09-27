import Link from 'next/link';

export default function HomePage() {
  const videos = [
  { id: 'VIDEO1', title: 'Sample Video 360p' },
];


  return (
    <div style={{ padding: '20px' }}>
      <h1>Video Catalog</h1>
      <ul>
        {videos.map(video => (
          <li key={video.id} style={{ marginBottom: '10px' }}>
            <Link href={`/watch/${video.id}`}>{video.title}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
