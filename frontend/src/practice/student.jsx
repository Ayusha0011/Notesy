import PropTypes from 'prop-types';

function Student(props) {
  return (
    <div>
      <p>Name: {props.name}</p>
      <p>Age: {props.age}</p>
      <p>Profession: {props.profession}</p>
      <p>Is Student?: {props.isStudent ? "Yes" : "No"}</p>
    </div>
  );
}

Student.propTypes = {
  name: PropTypes.string.isRequired,
  age: PropTypes.number.isRequired,
  profession: PropTypes.string,
  isStudent: PropTypes.bool,
}
Student.defaultProps ={
    name:"Guest",
    age : 0,
    profession :'Student',
    isStudent :true,
}
export default Student;
