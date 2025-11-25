import Button from '@/components/atoms/Button';
import { useNavigate } from 'react-router-dom';
import youtubeImg from '@assets/img/youtube.png';
import newsImg from '@assets/img/news.png';
import styles from './Shortcut.module.scss'

export const Shortcut = () => {

  const navigate = useNavigate();

  return (
    <div className={styles.nav}>
      <Button onClick={()=>navigate(`/youtube`)}>
        <img src={youtubeImg}/>
      </Button>
      <Button onClick={()=>navigate(`/news`)}>
        <img src={newsImg}/>
      </Button>
    </div>
  );
};