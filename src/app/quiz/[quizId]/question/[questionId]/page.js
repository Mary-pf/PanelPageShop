'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import "@/app/quiz/[quizId]/question/[questionId]/question.css"

export default function QuestionPage() {
  const router = useRouter();
    const data = {
    "preface": null,
    "questions": [
        {
            "num": "1",
            "question": {
                "text": "مسایلی مانند پس انداز، مخارج زندگی، مسکن، امنیت مالی و ... تا چه اندازه ذهن شما را مشغول میدارد؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "2",
            "question": {
                "text": "تا چه اندازه به سلامت جسمانی، بهداشت و احتمال ابتلاء به بیماری فکر میکنید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "3",
            "question": {
                "text": "میل جنسی خود را چگونه ارزیابی میکنید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "4",
            "question": {
                "text": "در انجام کارها و اقدامات مخاطره آمیز تا چه اندازه محتاطانه عمل میکنید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "5",
            "question": {
                "text": "از روبه رویی با تجارب جدید و شروع راههای ناشناخته تا چه اندازه اجتناب میکنید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "6",
            "question": {
                "text": "از نظر دوستان و همکاران خود تا چه اندازه وقت شناس، با نظم و ترتیب و قابل اعتماد هستید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "7",
            "question": {
                "text": "تا چه اندازه امنیت شغلی و داشتن شغل ثابت برایتان اهمیت دارد؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "8",
            "question": {
                "text": "احساس میکنید به چه میزان عشق، صمیمیت و مهرورزی نیاز دارید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "9",
            "question": {
                "text": "تا چه اندازه رفاه و سعادت انسانهای دیگر برایتان مهم است؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "10",
            "question": {
                "text": "چه مقدار نیاز دارید که دیگران شما را پذیرفته و دوستتان بدارند؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "11",
            "question": {
                "text": "چه مقدار نیاز دارید که دیگران شما را مورد لطف و مهر و محبت قرار داده و شما نیز متقابلا به آنها محبت کنید و به آنها احساس تعلق نمایید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "12",
            "question": {
                "text": "چه اندازه نیاز دارید که با دیگران مراوده داشته باشید و در مجالس، مراسم و فعالیتهای گروهی فعالانه شرکت کنید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "13",
            "question": {
                "text": "از نظر دوستان و همکاران خود تا چه اندازه گرم، صمیمی، دلسوز و مهربان هستید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "14",
            "question": {
                "text": "داشتن روابط خوب با عزیزان و اطرافیان تا چه اندازه برایتان مهم است؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "15",
            "question": {
                "text": "تا چه میزان نیاز دارید که تمام چیزهایی را که انجام میدهید را حتما خودتان انتخاب کنید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "16",
            "question": {
                "text": "تا چه میزان اعتقاد دارید که هیچکس نباید به شما بگوید که چگونه زندگی خود را اداره کنید(یعنی بگوید چه بکنید و چه نکنید)",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "17",
            "question": {
                "text": "تا چه میزان تمایل دارید آنچه را که میخواهی، بدون توجه به دخالتها و فشارهای همسرتان/ شریکتان حتما به انجام رسانید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "18",
            "question": {
                "text": "تا چه میزان اصرار دارید آنچه را که میخواهید بدون توجه به محدودیتهای درونی و بیرونی حتما به انجام برسانید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "19",
            "question": {
                "text": "فکر میکنید تا چه اندازه نیاز دارید که بدون دخالت و مزاحمت و حتی حضور دیگران زمانهایی را برای خودتان در اختیار داشته باشید که هرگونه دلتان میخواهد وقت بگذرانید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "20",
            "question": {
                "text": "تا چه اندازه تمایل دارید که به مکانهای جدید سفر کنید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "21",
            "question": {
                "text": "همواره به دنبال تغییر و چیزهای نو هستم و از محیطهای کاری ثابت و یکسان که تغییر نمیکنند احساس کسالت میکنم.",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "22",
            "question": {
                "text": "تا چه اندازه تلاش میکنید در زمینه کار خود به عنوان یک فرد توانمند و با لیاقت خود را نشان دهید و معروف شوید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "23",
            "question": {
                "text": "تا چه اندازه دوست دارید که به دیگران دستور بدهید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "24",
            "question": {
                "text": "فکر میکنید تا چه اندازه اهل رقابت هستید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "25",
            "question": {
                "text": "تا چه اندازه دوست دارید که دیگران (اعم از فرزند، همسر و یا دوستانتان) به حرف شما گوش دهند و از آن پیروی کنند؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "26",
            "question": {
                "text": "تا چه میزان تلاش میکنید تا ثابت کنید ایده، فکر و یا راه شما درست است و اصرار دارید که دیگران را متقاعد کنید که آن را قبول کنند؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "27",
            "question": {
                "text": "تا چه اندازه دغدغه رشد و پیشرفت دارید و در زندگی شخصی و حرفهایتان به دنبال شکوفایی هستید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "28",
            "question": {
                "text": "تا چه اندازه زمانتان را صرف یادگیری چیزهای جدید در زمینه‌های مختلف میکنید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "29",
            "question": {
                "text": "چقدر به شوخی، مزاح و لطیفه‌گویی علاقه مندید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "30",
            "question": {
                "text": "تا چه میزان به اوقات فراغت و سرگرمی‌های مخصوص به خودتان نیاز دارید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "31",
            "question": {
                "text": "میزان شوخ طبعی و خوش مشربی خود را چگونه ارزیابی می‌کنید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "32",
            "question": {
                "text": "تا چه میزان احساس می‌کنید که نیاز دارید به کارهای غیرجدی و غیررسمی از قبیل دوچرخه‌سواری، ماهیگیری، تماشای فیلم و دیگر سرگرمی‌های لذت‌بخش بپردازید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "33",
            "question": {
                "text": "تا چه اندازه به دنبال اوقات سرگرم کننده و موقعیت‌های شادی‌بخش از قبیل جشن ها، مهمانی‌ها، مراسم سرگرم‌کننده و بازی و ... هستید؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "34",
            "question": {
                "text": "خندیدن و خنداندن تا چه میزان در زندگی شما مهم است؟",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        },
        {
            "num": "35",
            "question": {
                "text": "از نظر من تفریح و بازی و شادی کردن جزء مهمی از زندگی است.",
                "audio": null,
                "image": null
            },
            "answer": {
                "text": false,
                "options": [
                    {
                        "num": "1",
                        "id": 0,
                        "text": "بسیار زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "2",
                        "id": 1,
                        "text": "زیاد",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "3",
                        "id": 2,
                        "text": "متوسط",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "4",
                        "id": 3,
                        "text": "کم",
                        "audio": null,
                        "image": null
                    },
                    {
                        "num": "5",
                        "id": 4,
                        "text": "بسیار کم",
                        "audio": null,
                        "image": null
                    }
                ]
            }
        }
    ]
}

const staticToken = 'ee8467ce-0193-451e-af71-a2d6dbee05e6'
  const { quizId } = useParams();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [textAnswer, setTextAnswer] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setQuestions(data.questions || []);
  }, []);

  useEffect(() => {
    if (questions[currentIndex]?.answer?.text !== true) {
      setTextAnswer('');
    }
  }, [currentIndex, questions]);

    useEffect(() => {
  if (!quizId || questions.length === 0) return;

  if (currentIndex >= questions.length) {
    const postData = async () => {
      try {
        const record = questions.map((q) => {
          const answer = answers[q.num];
          return typeof answer === 'number' ? answer : null;
        });

        if (!record.some((r) => r !== null)) {
          Swal.fire({
            icon: 'warning',
            title: 'هشدار',
            text: 'هیچ پاسخ معتبری برای ارسال وجود ندارد.',
          });
          return;
        }

        const res = await fetch(`https://api.braintest.ir/v1/record/${staticToken}/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ record }),
        });

        if (!res.ok) throw new Error('خطا در ذخیره آزمون');

        Swal.fire({
          icon: 'success',
          title: 'آزمون ثبت شد',
          text: `اگر خودتون برگزارکننده هستید در پنل خود مشاهده کنید در غیر این‌صورت از برگزار کننده آزمون پیگیری کنید.`,
          confirmButtonText: 'مشاهده نتیجه',
        }).then(() => {
          router.push(`/quiz/${quizId}/result`);
        });
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'خطا در ثبت آزمون',
          text: 'مشکلی در ارسال داده‌ها رخ داد. لطفاً دوباره تلاش کنید.',
        });
        console.error('Error:', error);
      }
    };

    postData();
  }
}, [currentIndex, questions, answers, router, quizId]);


  const handleAnswerChoice = (id) => {
    setAnswers((prev) => ({ ...prev, [questions[currentIndex].num]: id }));
    setCurrentIndex((prev) => prev + 1);
  };

  const handleAnswerText = () => {
    if (!textAnswer.trim()) return;
    // اگر متن مجاز نیست، مثلاً مقدار عددی ثابت مثل 1 بفرست:
    setAnswers((prev) => ({ ...prev, [questions[currentIndex].num]: 1 }));
    setCurrentIndex((prev) => prev + 1);
  };

  if (!questions.length) {
    return <div>در حال بارگذاری سوالات...</div>;
  }

  if (currentIndex >= questions.length) return null;

  const currentQuestion = questions[currentIndex];

  const hasAudio = !!currentQuestion.question.audio;
const hasVideo = !!currentQuestion.question.video;


  return (
    <div className="min-vh-100 d-flex justify-content-center align-items-center bg-record px-3" dir="rtl">
      <div className="card rounded-4 p-4 w-100 text-end" style={{ maxWidth: '600px', background: '#fff' }}>
        <h2 className="text-center mb-3 fw-bold text-primary">سوال {currentQuestion.num}</h2>
        <p className="text-center fs-5 mb-4">{currentQuestion.question.text}</p>
        {hasAudio && (
  <audio controls className="w-100 my-3">
    <source src={currentQuestion.question.audio} type="audio/mpeg" />
    مرورگر شما از پخش صوت پشتیبانی نمی‌کند.
  </audio>
)}

{hasVideo && (
  <video controls className="w-100 my-3" style={{ maxHeight: '400px' }}>
    <source src={currentQuestion.question.video} type="video/mp4" />
    مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
  </video>
)}


        {currentQuestion.answer.text === true ? (
          <>
            <textarea
              rows={1}
              value={textAnswer}
              onChange={(e) => setTextAnswer(e.target.value)}
              onInput={(e) => {
                const target = e.target;
                target.style.height = 'auto';
                target.style.height = `${target.scrollHeight}px`;
              }}
              className="form-control text-end rounded-4 shadow-sm border border-2 border-light-subtle"
              placeholder="پاسخ خود را وارد کنید..."
              style={{
                resize: 'none',
                overflow: 'hidden',
                fontSize: '1rem',
                padding: '12px 16px',
                lineHeight: 1.8,
                minHeight: '45px',
                maxHeight: '250px',
              }}
            />
            <div className="d-flex justify-content-between mt-4">
              {currentIndex > 0 && (
                <button
                  className="btn custom-prev-btn px-4 py-2 rounded-pill d-flex justify-content-center mx-auto fw-semibold shadow-sm "
                  onClick={() => setCurrentIndex((prev) => prev - 1)}
                >
                  سوال قبلی
                </button>
              )}
              <button
                className="btn btn-primary px-5 py-2 rounded-pill fw-semibold shadow-sm"
                onClick={handleAnswerText}
                disabled={!textAnswer.trim()}
              >
                ادامه
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="d-grid gap-3">
              {currentQuestion.answer.options.map((opt) => (
                <button
                  key={opt.id}
                  className="btn text-end fw-semibold rounded-3 btn-outline-secondary custom-option-btn"
                  onClick={() => handleAnswerChoice(opt.id)}
                >
                  {opt.text}
                </button>
              ))}
            </div>
            <div className="mt-3 d-flex justify-content-start">
              {currentIndex > 0 && (
                <button
                  className="btn custom-prev-btn px-4 py-2 rounded-pill fw-semibold shadow-sm"
                  onClick={() => setCurrentIndex((prev) => prev - 1)}
                >
                  سوال قبلی
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
