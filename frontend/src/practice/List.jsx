import PropTypes from 'prop-types';
import propTypes from 'prop-types';
function List(props) {
  const itemlist = props.items;

  // Filter based on calories
  const lowCalFruits = itemlist.filter(item => item.calories < 100);
  const highCalFruits = itemlist.filter(item => item.calories > 100);

  // Create list items (right now we’re rendering all items — you can switch to lowCalFruits or highCalFruits too)
  const ListItems = itemlist.map(item => (
    <li key={item.id}>
      {item.name}: &nbsp;<b>{item.calories}</b>
    </li>
  ));

  return (
    <div>
      <h2>{props.category}</h2>
      <ul>{ListItems}</ul>
    </div>
  );
}

export default List;
List.propTypes ={
    category: PropTypes.string,
    items: propTypes.arrayOf(propTypes.shape({id:PropTypes.number,
        name:PropTypes.string,
        calories:PropTypes.number}))
    
}
List.defaultProps ={
    category:"food",
    items:[],
}