export default function CropLoader() {
  return <div className="crop-loader" role="status" aria-label="Loading CROP">
    <div className="crop-loader-stage">
      <span className="crop-loader-ring" />
      <img className="crop-loader-logo" src="/crop-mark.svg" alt="" />
      <img className="crop-loader-coin" src="/ctzs-coin.svg" alt="" />
    </div>
  </div>;
}
