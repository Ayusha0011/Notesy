import profile from "../images/random.jpg";

function Card() {
  return (
    // Add flex-col to stack items vertically
    // Also, ensure the card has appropriate dimensions and background for visibility
    <div className="bg-white shadow-lg rounded-lg p-6 flex flex-col justify-center items-center w-80">
      <img
        className="w-54 h-64 rounded-md object-cover shadow-md" // Removed p-4 m-4 from img; apply to card or specific children if needed
        alt="An image of A random person"
        src={profile}
      />
      <h2 className="mt-4 text-xl font-semibold">Hello World</h2> {/* Added margin-top for spacing */}
      <p className="text-gray-600 text-center">Notesy Web Application</p> {/* Added text-center */}
    </div>
  );
}

export default Card;