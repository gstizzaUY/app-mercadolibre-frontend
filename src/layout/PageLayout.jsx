import Container from '@mui/material/Container';
import PropTypes from 'prop-types';

export default function PageLayout({ children, maxWidth }) {
  return (
    <Container maxWidth={maxWidth} sx={{ mt: 4, mb: 4 }}>
      {children}
    </Container>
  );
}

PageLayout.defaultProps = {
  maxWidth: 'xl',
};

PageLayout.propTypes = {
  children: PropTypes.node.isRequired,
  maxWidth: PropTypes.string,
};
