import PropTypes from 'prop-types';

function UserGreeting(props) {
  const displayName = props.username || "Guest";

  const welcomeMessage = (
    <h2 className="text-4xl font-pacifico text-pink-500 bg-pink-100">
      Welcome {displayName}
    </h2>
  );

  const loginPrompt = (
    <h2 className="text-4xl font-pacifico text-red-500 bg-pink-100">
      Please log in to continue
    </h2>
  );

  return props.isLoggedIn ? welcomeMessage : loginPrompt;
}

UserGreeting.propTypes = {
  isLoggedIn: PropTypes.bool,
  username: PropTypes.string,
};

UserGreeting.defaultProps = {
  isLoggedIn: false,
  username: "Guest",
};

export default UserGreeting;
