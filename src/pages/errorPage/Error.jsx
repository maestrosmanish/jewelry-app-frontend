import React from 'react'
import errorImage from '../../assets/img/images/error/404-dark.svg'; 

export default function Error() {
  return (
<>
<div className='w-full h-screen bg-blue-600 flex justify-center items-center'>
<img src={errorImage} alt="error" />
</div>
</>
  )
}
